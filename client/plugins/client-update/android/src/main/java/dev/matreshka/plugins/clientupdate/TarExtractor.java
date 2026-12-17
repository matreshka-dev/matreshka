package dev.matreshka.plugins.clientupdate;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Распаковка tar-архива, который создаёт `npm pack`.
 *
 * Формат простой: архив — это цепочка блоков по 512 байт. Перед каждым файлом
 * идёт блок-заголовок (имя, размер, тип), за ним — содержимое файла, дополненное
 * нулями до кратности 512. Конец архива — блок из одних нулей.
 *
 * Чтение строгое: всё непонятное (неизвестный тип записи, неверная контрольная
 * сумма заголовка, обрезанный архив) — ошибка, а не тихий пропуск, чтобы
 * не получить бандл с недостающими файлами.
 */
final class TarExtractor {

    private static final int BLOCK = 512;

    /** Что делать с каждым файлом из архива. */
    interface EntryHandler {
        /**
         * @param path путь внутри архива, например `package/index.html`
         * @param data содержимое файла; для папок — {@code null}
         */
        void onEntry(String path, byte[] data) throws ClientUpdateException;
    }

    private TarExtractor() {}

    static void read(byte[] tar, EntryHandler handler) throws ClientUpdateException {
        int offset = 0;
        // Расширенный заголовок pax может задать длинное имя для следующего файла.
        String paxPath = null;

        while (true) {
            if (offset + BLOCK > tar.length) {
                throw corrupt("archive ended without end-of-archive marker");
            }
            if (isZeroBlock(tar, offset)) {
                return;
            }
            verifyChecksum(tar, offset);

            String name = readString(tar, offset, 100);
            String prefix = readString(tar, offset + 345, 155);
            long size = readOctal(tar, offset + 124, 12);
            byte type = tar[offset + 156];
            String path = paxPath != null ? paxPath : prefix.isEmpty() ? name : prefix + "/" + name;
            paxPath = null;

            int dataStart = offset + BLOCK;
            if (size > Integer.MAX_VALUE || dataStart + size > tar.length) {
                throw corrupt("entry " + path + " is truncated");
            }
            int dataSize = (int) size;
            offset = dataStart + ((dataSize + BLOCK - 1) / BLOCK) * BLOCK;

            switch (type) {
                case '0':
                case 0:
                    byte[] data = new byte[dataSize];
                    System.arraycopy(tar, dataStart, data, 0, dataSize);
                    handler.onEntry(path, data);
                    break;
                case '5':
                    handler.onEntry(path, null);
                    break;
                case 'x':
                    paxPath = readPaxPath(tar, dataStart, dataSize);
                    break;
                case 'g':
                    // Глобальные pax-заголовки не влияют на имена файлов.
                    break;
                default:
                    throw corrupt("unsupported entry type '" + (char) type + "' for " + path);
            }
        }
    }

    /**
     * Превращает путь из архива в файл внутри {@code root}. Путь не должен
     * выводить за пределы {@code root} (защита от `../` в чужом архиве).
     */
    static File safeTarget(File root, String relative) throws ClientUpdateException {
        if (relative.isEmpty() || relative.startsWith("/") || relative.indexOf('\0') >= 0) {
            throw new ClientUpdateException(ClientUpdateErrorCode.UNSAFE_PATH, "unsafe path in archive: " + relative);
        }
        try {
            String rootPath = root.getCanonicalPath() + File.separator;
            File target = new File(root, relative);
            if (!target.getCanonicalPath().startsWith(rootPath)) {
                throw new ClientUpdateException(ClientUpdateErrorCode.UNSAFE_PATH, "path escapes snapshot: " + relative);
            }
            return target;
        } catch (IOException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot resolve path " + relative, e);
        }
    }

    static void writeFile(File target, byte[] data) throws ClientUpdateException {
        File parent = target.getParentFile();
        if (parent != null && !parent.isDirectory() && !parent.mkdirs()) {
            throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot create dir " + parent);
        }
        try (OutputStream out = new FileOutputStream(target)) {
            out.write(data);
        } catch (IOException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot write " + target, e);
        }
    }

    private static boolean isZeroBlock(byte[] tar, int offset) {
        for (int i = offset; i < offset + BLOCK; i++) {
            if (tar[i] != 0) {
                return false;
            }
        }
        return true;
    }

    /** Контрольная сумма заголовка: сумма всех байт, где поле самой суммы считается пробелами. */
    private static void verifyChecksum(byte[] tar, int offset) throws ClientUpdateException {
        long expected = readOctal(tar, offset + 148, 8);
        long actual = 0;
        for (int i = 0; i < BLOCK; i++) {
            boolean inChecksumField = i >= 148 && i < 156;
            actual += inChecksumField ? ' ' : (tar[offset + i] & 0xff);
        }
        if (expected != actual) {
            throw corrupt("header checksum mismatch");
        }
    }

    private static String readString(byte[] data, int start, int length) {
        int end = start;
        while (end < start + length && data[end] != 0) {
            end++;
        }
        return new String(data, start, end - start, StandardCharsets.UTF_8);
    }

    private static long readOctal(byte[] data, int start, int length) throws ClientUpdateException {
        if ((data[start] & 0x80) != 0) {
            throw corrupt("binary-encoded numbers are not supported");
        }
        String text = readString(data, start, length).trim();
        if (text.isEmpty()) {
            return 0;
        }
        try {
            return Long.parseLong(text, 8);
        } catch (NumberFormatException e) {
            throw corrupt("invalid octal number '" + text + "'");
        }
    }

    /** Ищет запись `path=...` в pax-заголовке. Формат записи: `<длина> <ключ>=<значение>\n`. */
    private static String readPaxPath(byte[] tar, int start, int size) {
        String text = new String(tar, start, size, StandardCharsets.UTF_8);
        for (String line : text.split("\n")) {
            int space = line.indexOf(' ');
            if (space < 0) {
                continue;
            }
            String record = line.substring(space + 1);
            if (record.startsWith("path=")) {
                return record.substring("path=".length());
            }
        }
        return null;
    }

    private static ClientUpdateException corrupt(String message) {
        return new ClientUpdateException(ClientUpdateErrorCode.CORRUPT_ARCHIVE, "tar: " + message);
    }
}
