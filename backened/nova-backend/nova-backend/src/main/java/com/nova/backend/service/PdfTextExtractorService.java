package com.nova.backend.service;

import java.io.File;
import java.io.IOException;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;


@Service
public class PdfTextExtractorService {


    public String extractText(String filePath) throws IOException {


        File file = new File(filePath);


        try (var document = Loader.loadPDF(file)) {

            PDFTextStripper stripper = new PDFTextStripper();

            return stripper.getText(document);
        }
    }

}