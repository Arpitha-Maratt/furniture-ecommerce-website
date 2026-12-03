package com.furniture.furniture_backend.exception;

public class EmailAlreadyExistsException  extends RuntimeException {

    public EmailAlreadyExistsException(String message) {
        super(message);
    }
}
