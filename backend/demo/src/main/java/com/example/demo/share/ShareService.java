package com.example.demo.share;

import com.example.demo.files.FileEntity;
import com.example.demo.files.FileRepository;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class ShareService {

	private final ShareLinkRepository shareLinkRepository;
	private final FileRepository fileRepository;

	private static final SecureRandom RANDOM = new SecureRandom();

	public ShareService(ShareLinkRepository shareLinkRepository, FileRepository fileRepository) {
		this.shareLinkRepository = shareLinkRepository;
		this.fileRepository = fileRepository;
	}

	@Transactional
	public ShareLink createShare(Long fileId, PermissionType permissionType, Integer expireHours) {
		FileEntity file = fileRepository.findById(fileId).orElseThrow();
		ShareLink link = new ShareLink();
		link.setFile(file);
		link.setPermissionType(permissionType == null ? PermissionType.VIEW : permissionType);
		link.setLinkToken(generateToken());
		Instant expiry = Instant.now().plus(expireHours == null ? 24 : expireHours, ChronoUnit.HOURS);
		link.setExpiryDate(expiry);
		return shareLinkRepository.save(link);
	}

	@Transactional(readOnly = true)
	public ResolvedShare resolveForDownload(String token) {
		ShareLink link = shareLinkRepository.findByLinkToken(token).orElseThrow();
		if (Instant.now().isAfter(link.getExpiryDate())) {
			throw new RuntimeException("Link expired");
		}
		if (link.getPermissionType() != PermissionType.VIEW && link.getPermissionType() != PermissionType.EDIT) {
			throw new RuntimeException("Invalid permission");
		}
		FileEntity file = link.getFile();
		return new ResolvedShare(file.getId(), file.getStoragePath(), file.getFilename(), file.getFileType());
	}

	private String generateToken() {
		byte[] bytes = new byte[32];
		RANDOM.nextBytes(bytes);
		StringBuilder sb = new StringBuilder();
		for (byte b : bytes) {
			sb.append(String.format("%02x", b));
		}
		return sb.toString();
	}

	public record ResolvedShare(Long fileId, String storagePath, String filename, String contentType) {}
}


