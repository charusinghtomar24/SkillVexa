package com.nova.backend.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.nova.backend.entity.Resume;
import com.nova.backend.service.ResumeService;

@RestController
@RequestMapping("/resumes")
@SuppressWarnings("null")
public class ResumeController {

    private final ResumeService resumeService;


    public ResumeController(
            ResumeService resumeService
    ) {
        this.resumeService = resumeService;
    }


    @PostMapping("/upload")
    public Resume uploadResume(
            @RequestParam Long userId,
            @RequestParam MultipartFile file
    ) throws IOException {

        System.out.println("User ID: " + userId);
        System.out.println(
                "File Name: " + file.getOriginalFilename()
        );

        return resumeService.uploadResume(
                userId,
                file
        );
    }


    @GetMapping("/user/{userId}")
    public List<Resume> getUserResumes(
            @PathVariable Long userId
    ) {

        return resumeService.getUserResumes(
                userId
        );
    }


    @GetMapping("/view/{id}")
    public ResponseEntity<Resource> viewResume(
            @PathVariable Long id
    ) throws IOException {

        Resume resume =
                resumeService.getResumeById(id);


        if (resume == null) {
            return ResponseEntity.notFound().build();
        }


        Path filePath =
                Paths.get(resume.getFilePath());


        if (!Files.exists(filePath)) {
            return ResponseEntity.notFound().build();
        }


        UrlResource resource =
                new UrlResource(
                        filePath.toUri()
                );


        if (!resource.exists()
                || !resource.isReadable()) {

            return ResponseEntity.notFound().build();
        }


        String contentType =
                Files.probeContentType(filePath);


        if (contentType == null) {

            contentType =
                    MediaType.APPLICATION_PDF_VALUE;
        }


        return ResponseEntity.ok()
                .contentType(
                        MediaType.parseMediaType(
                                contentType
                        )
                )
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\""
                                + resume.getFileName()
                                + "\""
                )
                .body(resource);
    }


    @DeleteMapping("/{id}")
    public String deleteResume(
            @PathVariable Long id
    ) {

        resumeService.deleteResume(id);

        return "Resume deleted successfully";
    }
}