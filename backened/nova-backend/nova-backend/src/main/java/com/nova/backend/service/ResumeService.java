package com.nova.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.nova.backend.entity.Resume;
import com.nova.backend.repository.ResumeRepository;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;

    private final String uploadDirectory = "uploads/resumes/";


    public ResumeService(ResumeRepository resumeRepository) {
        this.resumeRepository = resumeRepository;
    }


    public Resume uploadResume(
            Long userId,
            MultipartFile file
    ) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "File cannot be empty"
            );
        }


        Path uploadPath =
                Paths.get(uploadDirectory);


        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }


        String fileName =
                file.getOriginalFilename();


        if (fileName == null || fileName.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid file name"
            );
        }


        // Keep only the original file name, not its directory path.
        fileName = Paths.get(fileName)
                .getFileName()
                .toString();


        // Generate a unique stored name to avoid duplicate-file errors.
        String storedFileName =
                UUID.randomUUID().toString()
                        + "_"
                        + fileName;


        Path filePath =
                uploadPath.resolve(storedFileName);


        try (var inputStream = file.getInputStream()) {
            Files.copy(
                    inputStream,
                    filePath
            );
        }


        Resume resume =
                new Resume();


        resume.setUserId(userId);

        // Preserve the original file name in the database.
        resume.setFileName(fileName);

        resume.setFilePath(
                filePath.toString()
        );

        resume.setFileType(
                file.getContentType()
        );


        return resumeRepository.save(resume);
    }


    public List<Resume> getUserResumes(
            Long userId
    ) {

        return resumeRepository.findByUserId(userId);
    }


    public Resume getResumeById(
            Long id
    ) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Resume id cannot be null"
            );
        }


        return resumeRepository.findById(id)
                .orElse(null);
    }


    public void deleteResume(
            Long id
    ) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Resume id cannot be null"
            );
        }


        resumeRepository.deleteById(id);
    }
}