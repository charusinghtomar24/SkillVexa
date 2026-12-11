package com.nova.backend.controller;

import java.io.IOException;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.service.PdfTextExtractorService;


@RestController
@RequestMapping("/pdf")
public class PdfTestController {


    private final PdfTextExtractorService pdfTextExtractorService;


    public PdfTestController(
            PdfTextExtractorService pdfTextExtractorService
    ) {

        this.pdfTextExtractorService = pdfTextExtractorService;
    }



    @GetMapping("/extract")
    public String extractPdfText(
            @RequestParam String path
    ) throws IOException {


        return pdfTextExtractorService.extractText(path);
    }

}