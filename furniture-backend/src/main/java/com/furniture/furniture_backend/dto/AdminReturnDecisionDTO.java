package com.furniture.furniture_backend.dto;

import com.furniture.furniture_backend.entity.ReturnStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class AdminReturnDecisionDTO {

    @NotNull(message = "Return status is required")
    private ReturnStatus status;

    @Size(max = 500, message = "Admin comment cannot exceed 500 characters")
    private String adminComment;

    public ReturnStatus getStatus() {
        return status;
    }

    public void setStatus(ReturnStatus status) {
        this.status = status;
    }

    public String getAdminComment() {
        return adminComment;
    }

    public void setAdminComment(String adminComment) {
        this.adminComment = adminComment;
    }
}