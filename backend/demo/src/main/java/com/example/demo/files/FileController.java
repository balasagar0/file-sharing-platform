package com.example.demo.files;

import com.example.demo.analytics.AnalyticsService;
import com.example.demo.files.FileRepository;
import com.example.demo.user.UserRepository;
import com.example.demo.user.User;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/files")
public class FileController {

	private final FileStorageService fileStorageService;
	private final AnalyticsService analyticsService;
	private final UserRepository userRepository;
	private final FileRepository fileRepository;

	public FileController(FileStorageService fileStorageService, AnalyticsService analyticsService, UserRepository userRepository, FileRepository fileRepository) {
		this.fileStorageService = fileStorageService;
		this.analyticsService = analyticsService;
		this.userRepository = userRepository;
		this.fileRepository = fileRepository;
	}

	@PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Long> upload(@RequestPart("file") MultipartFile file) throws Exception {
		FileEntity saved = fileStorageService.store(file);
		return ResponseEntity.ok(saved.getId());
	}

	@GetMapping
	public ResponseEntity<List<FileEntity>> getMyFiles() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		User owner = userRepository.findByUsername(auth.getName()).orElseThrow();
		List<FileEntity> files = fileRepository.findAll().stream()
				.filter(f -> f.getOwner().getId().equals(owner.getId()))
				.toList();
		return ResponseEntity.ok(files);
	}
	@GetMapping("/{id}/download")
	public ResponseEntity<Resource> download(@PathVariable Long id) throws Exception {
		FileStorageService.ResourceWithMeta data = fileStorageService.loadForOwner(id);
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		userRepository.findByUsername(auth.getName()).ifPresent(user -> {
			fileRepository.findById(id).ifPresent(file -> analyticsService.logDownload(file, user));
		});
		return ResponseEntity.ok()
				.contentType(MediaType.parseMediaType(data.contentType()))
				.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + data.filename().replace("\"", "") + "\"")
				.body(data.resource());
	}
}


