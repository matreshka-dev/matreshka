package dev.matreshka.plugins.clientupdate;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** Минимальный ustar reader (npm pack tarball). */
final class TarExtractor {

    static final class Entry {
        final String path;
        final byte[] data;
        final boolean directory;

        Entry(String path, byte[] data, boolean directory) {
            this.path = path;
            this.data = data;
            this.directory = directory;
        }
    }

    private TarExtractor() {}

    static List<Entry> untar(byte[] tar) throws IOException {
        List<Entry> entries = new ArrayList<>();
        int offset = 0;

        while (offset + 512 <= tar.length) {
            byte[] header = new byte[512];
            System.arraycopy(tar, offset, header, 0, 512);
            offset += 512;

            if (isAllZero(header)) {
                break;
            }

            String name = readString(header, 0, 100);
            String prefix = readString(header, 345, 155);
            int size = readOctal(header, 124, 12);
            byte typeFlag = header[156];
            String fullName = prefix.isEmpty() ? name : prefix + "/" + name;

            byte[] fileData = new byte[size];
            if (offset + size > tar.length) {
                throw new IOException("tar truncated at " + fullName);
            }
            System.arraycopy(tar, offset, fileData, 0, size);
            offset += ((size + 511) / 512) * 512;

            if (typeFlag == '5') {
                entries.add(new Entry(fullName, new byte[0], true));
            } else if (typeFlag == 0 || typeFlag == '0') {
                entries.add(new Entry(fullName, fileData, false));
            }
        }

        return entries;
    }

    static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) != -1) {
            out.write(buf, 0, n);
        }
        return out.toByteArray();
    }

    private static boolean isAllZero(byte[] header) {
        for (byte b : header) {
            if (b != 0) {
                return false;
            }
        }
        return true;
    }

    private static String readString(byte[] data, int start, int length) {
        int end = start;
        int max = Math.min(start + length, data.length);
        while (end < max && data[end] != 0) {
            end++;
        }
        return new String(data, start, end - start, StandardCharsets.UTF_8);
    }

    private static int readOctal(byte[] data, int start, int length) {
        String text = readString(data, start, length).trim();
        if (text.isEmpty()) {
            return 0;
        }
        return Integer.parseInt(text, 8);
    }
}
