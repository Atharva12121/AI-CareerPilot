package com.career.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class PdfExtractionService {

    public String extractText(MultipartFile file) throws IOException {
        try (InputStream in = file.getInputStream()) {
        	System.out.println(file);
            return extractText(in);
        }
    }

    public String extractText(Path storedFilePath) throws IOException {
        try (InputStream in = Files.newInputStream(storedFilePath)) {
        	System.out.println(storedFilePath);
            return extractText(in);
        }
    }

    private String extractText(InputStream in) throws IOException {
        try (PDDocument document = Loader.loadPDF(in.readAllBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
           
//            return stripper.getText(document);
            String text = stripper.getText(document);
            System.out.println("Extracted text length: " + text.length());
            System.out.println("First 200 chars: " + text.substring(0, Math.min(200, text.length())));
            return text;
            
        }
    }
    public String extractText(byte[] fileBytes) throws IOException {
        try (PDDocument document = Loader.loadPDF(fileBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            System.out.println("Extracted text length: " + text.length());
            return text;
        }
    }
}