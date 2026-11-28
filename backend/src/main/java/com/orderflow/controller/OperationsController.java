package com.orderflow.controller;

import com.orderflow.dto.OperationsSummaryResponse;
import com.orderflow.service.OperationsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/operations")
@RequiredArgsConstructor
public class OperationsController {

    private final OperationsService operationsService;

    @GetMapping("/summary")
    public ResponseEntity<OperationsSummaryResponse> getSummary() {
        return ResponseEntity.ok(operationsService.getSummary());
    }
}
