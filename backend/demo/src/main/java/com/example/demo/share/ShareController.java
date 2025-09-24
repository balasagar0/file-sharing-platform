package com.example.demo.share;

import com.example.demo.analytics.AnalyticsService;
import com.example.demo.user.User;
import com.example.demo.user.UserRepository;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;

record CreateShareRequest(PermissionType permissionType, Integer expireHours) {}

@RestController
@RequestMapping("/share")
public class ShareController {

	private final ShareService shareService;
	private final AnalyticsService analyticsService;
	private final UserRepository userRepository;

	public ShareController(ShareService shareService, AnalyticsService analyticsService, UserRepository userRepository) {
		this.shareService = shareService;
		this.analyticsService = analyticsService;
		this.userRepository = userRepository;
	}

	@PostMapping("/{fileId}")
	public ResponseEntity<String> create(@PathVariable Long fileId, @RequestBody(required = false) CreateShareRequest request) {
		PermissionType permission = request == null ? PermissionType.VIEW : request.permissionType();
		Integer hours = request == null ? null : request.expireHours();
		ShareLink link = shareService.createShare(fileId, permission, hours);
		return ResponseEntity.ok(link.getLinkToken());
	}

    @GetMapping("/{token}/download")
    public ResponseEntity<Resource> download(@PathVariable String token) throws Exception {
        ShareService.ResolvedShare rs = shareService.resolveForDownload(token);
        Resource resource = new FileSystemResource(Path.of(rs.storagePath()));
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            User user = userRepository.findByUsername(auth.getName()).orElse(null);
            if (user != null) {
                com.example.demo.files.FileEntity fileEntity = new com.example.demo.files.FileEntity();
                fileEntity.setId(rs.fileId());
                analyticsService.logDownload(fileEntity, user);
            }
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(rs.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + rs.filename().replace("\"", "") + "\"")
                .body(resource);
    }
}


