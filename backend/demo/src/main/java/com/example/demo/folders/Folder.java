package com.example.demo.folders;

import com.example.demo.files.FileEntity;
import com.example.demo.user.User;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "folders")
public class Folder {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 255)
	private String name;

	@ManyToOne(optional = false, fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id")
	private User owner;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "parent_id")
	private Folder parentFolder;

	@OneToMany(mappedBy = "parentFolder", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<Folder> subfolders = new ArrayList<>();

	@OneToMany(mappedBy = "folder")
	private List<FileEntity> files = new ArrayList<>();

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public String getName() { return name; }
	public void setName(String name) { this.name = name; }

	public User getOwner() { return owner; }
	public void setOwner(User owner) { this.owner = owner; }

	public Folder getParentFolder() { return parentFolder; }
	public void setParentFolder(Folder parentFolder) { this.parentFolder = parentFolder; }

	public List<Folder> getSubfolders() { return subfolders; }
	public void setSubfolders(List<Folder> subfolders) { this.subfolders = subfolders; }

	public List<FileEntity> getFiles() { return files; }
	public void setFiles(List<FileEntity> files) { this.files = files; }
}


