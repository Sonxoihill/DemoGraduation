package com.example.demograduation.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class SlotAlreadyBookedException extends RuntimeException {

    public SlotAlreadyBookedException() {
        super("Khung giờ này vừa có người đặt, vui lòng chọn khung giờ khác");
    }

    public SlotAlreadyBookedException(String message) {
        super(message);
    }
}
