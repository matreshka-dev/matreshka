package dev.matreshka.plugins.clientupdate;

/** Ошибка обновления с кодом, который уходит в JS. */
final class ClientUpdateException extends Exception {

    final ClientUpdateErrorCode code;

    ClientUpdateException(ClientUpdateErrorCode code, String message) {
        super(message);
        this.code = code;
    }

    ClientUpdateException(ClientUpdateErrorCode code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }
}
