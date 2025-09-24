package com.example.demo.share;

import com.example.demo.files.FileEntity;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "share_links", indexes = {
		@Index(name = "idx_share_token", columnList = "linkToken", unique = true)
})
public class ShareLink {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false, fetch = FetchType.LAZY)
	@JoinColumn(name = "file_id")
	private FileEntity file;

	@Column(nullable = false, unique = true, length = 200)
	private String linkToken;

	@Column(nullable = false)
	@Enumerated(EnumType.STRING)
	private PermissionType permissionType;

	@Column(nullable = false)
	private Instant expiryDate;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public FileEntity getFile() { return file; }
	public void setFile(FileEntity file) { this.file = file; }

	public String getLinkToken() { return linkToken; }
	public void setLinkToken(String linkToken) { this.linkToken = linkToken; }

	public PermissionType getPermissionType() { return permissionType; }
	public void setPermissionType(PermissionType permissionType) { this.permissionType = permissionType; }

	public Instant getExpiryDate() { return expiryDate; }
	public void setExpiryDate(Instant expiryDate) { this.expiryDate = expiryDate; }
}


