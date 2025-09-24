package com.example.demo.files;

import com.example.demo.user.User;
import com.example.demo.folders.Folder;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "files")
public class FileEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String filename;

	@Column(nullable = false)
	private String fileType;

	@Column(nullable = false)
	private Long size;

	@Column(nullable = false)
	private Instant uploadTime;

	@Column(nullable = false)
	private String storagePath;

	@ManyToOne(optional = false, fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id")
	private User owner;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "folder_id")
	private Folder folder;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public String getFilename() { return filename; }
	public void setFilename(String filename) { this.filename = filename; }

	public String getFileType() { return fileType; }
	public void setFileType(String fileType) { this.fileType = fileType; }

	public Long getSize() { return size; }
	public void setSize(Long size) { this.size = size; }

	public Instant getUploadTime() { return uploadTime; }
	public void setUploadTime(Instant uploadTime) { this.uploadTime = uploadTime; }

	public String getStoragePath() { return storagePath; }
	public void setStoragePath(String storagePath) { this.storagePath = storagePath; }

	public User getOwner() { return owner; }
	public void setOwner(User owner) { this.owner = owner; }

	public Folder getFolder() { return folder; }
	public void setFolder(Folder folder) { this.folder = folder; }
}


