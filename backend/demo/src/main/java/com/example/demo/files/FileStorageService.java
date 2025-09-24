package com.example.demo.files;

import com.example.demo.user.User;
import com.example.demo.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.UUID;

@Service
public class FileStorageService {

	private final Path uploadsRoot;
	private final FileRepository fileRepository;
	private final UserRepository userRepository;

	public FileStorageService(@Value("${app.uploads-dir:uploads}") String uploadsDir,
							FileRepository fileRepository,
							UserRepository userRepository) throws IOException {
		this.uploadsRoot = Paths.get(uploadsDir).toAbsolutePath().normalize();
		Files.createDirectories(this.uploadsRoot);
		this.fileRepository = fileRepository;
		this.userRepository = userRepository;
	}

	@Transactional
	public FileEntity store(MultipartFile file) throws IOException {
		String originalFilename = file.getOriginalFilename() == null ? "file" : Path.of(file.getOriginalFilename()).getFileName().toString();
		String extension = "";
		int dot = originalFilename.lastIndexOf('.');
		if (dot > -1) { extension = originalFilename.substring(dot); }
		String storedName = UUID.randomUUID() + extension;
		Path destination = uploadsRoot.resolve(storedName);
		Files.copy(file.getInputStream(), destination);

		User owner = getCurrentUser();

		FileEntity entity = new FileEntity();
		entity.setFilename(originalFilename);
		entity.setFileType(detectContentType(destination, file));
		entity.setSize(file.getSize());
		entity.setUploadTime(Instant.now());
		entity.setStoragePath(destination.toString());
		entity.setOwner(owner);
		return fileRepository.save(entity);
	}

	@Transactional(readOnly = true)
	public ResourceWithMeta loadForOwner(Long id) throws IOException {
		FileEntity entity = fileRepository.findById(id).orElseThrow(() -> new IOException("File not found"));
		User current = getCurrentUser();
		if (!entity.getOwner().getId().equals(current.getId())) {
			throw new IOException("Access denied");
		}
		Path path = Paths.get(entity.getStoragePath());
		Resource resource = new FileSystemResource(path);
		if (!resource.exists()) {
			throw new IOException("Stored file missing");
		}
		return new ResourceWithMeta(resource, entity.getFilename(), entity.getFileType());
	}

	private String detectContentType(Path path, MultipartFile fallback) throws IOException {
		String type = Files.probeContentType(path);
		if (type == null || type.isBlank()) {
			return fallback.getContentType() != null ? fallback.getContentType() : MediaType.APPLICATION_OCTET_STREAM_VALUE;
		}
		return type;
	}

	private User getCurrentUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		String username = auth.getName();
		return userRepository.findByUsername(username).orElseThrow();
	}

	public record ResourceWithMeta(Resource resource, String filename, String contentType) {}
}


