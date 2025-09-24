package com.example.demo.analytics;

import com.example.demo.files.FileEntity;
import com.example.demo.files.FileRepository;
import com.example.demo.user.User;
import com.example.demo.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {

	private final DownloadLogRepository downloadLogRepository;
	private final FileRepository fileRepository;
	private final UserRepository userRepository;

	public AnalyticsService(DownloadLogRepository downloadLogRepository, FileRepository fileRepository, UserRepository userRepository) {
		this.downloadLogRepository = downloadLogRepository;
		this.fileRepository = fileRepository;
		this.userRepository = userRepository;
	}

	@Transactional
	public void logDownload(FileEntity file, User user) {
		DownloadLog log = new DownloadLog();
		log.setFile(file);
		log.setUser(user);
		log.setTimestamp(Instant.now());
		downloadLogRepository.save(log);
	}

	@Transactional(readOnly = true)
	public Map<String, Object> myFilesStats() {
		User owner = getCurrentUser();
		List<FileEntity> myFiles = fileRepository.findAll().stream().filter(f -> f.getOwner().getId().equals(owner.getId())).toList();
		Map<Long, Long> counts = new HashMap<>();
		for (Object[] row : downloadLogRepository.countDownloadsByOwner(owner)) {
			counts.put((Long) row[0], (Long) row[1]);
		}
		Map<String, Object> result = new HashMap<>();
		result.put("totalUploads", myFiles.size());
		Map<Long, Long> perFile = new HashMap<>();
		for (FileEntity f : myFiles) {
			perFile.put(f.getId(), counts.getOrDefault(f.getId(), 0L));
		}
		result.put("downloadsPerFile", perFile);
		return result;
	}

	private User getCurrentUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		String username = auth.getName();
		return userRepository.findByUsername(username).orElseThrow();
	}
}


