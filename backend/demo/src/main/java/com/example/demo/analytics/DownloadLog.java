package com.example.demo.analytics;

import com.example.demo.files.FileEntity;
import com.example.demo.user.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "download_logs", indexes = {
		@Index(name = "idx_log_file", columnList = "file_id"),
		@Index(name = "idx_log_user", columnList = "user_id")
})
public class DownloadLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false, fetch = FetchType.LAZY)
	@JoinColumn(name = "file_id")
	private FileEntity file;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id")
	private User user;

	@Column(nullable = false)
	private Instant timestamp;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public FileEntity getFile() { return file; }
	public void setFile(FileEntity file) { this.file = file; }

	public User getUser() { return user; }
	public void setUser(User user) { this.user = user; }

	public Instant getTimestamp() { return timestamp; }
	public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}


