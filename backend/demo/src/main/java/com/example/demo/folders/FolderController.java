package com.example.demo.folders;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

record CreateFolderRequest(String name, Long parentId) {}

@RestController
@RequestMapping("/folders")
public class FolderController {

	private final FolderService folderService;

	public FolderController(FolderService folderService) {
		this.folderService = folderService;
	}

	@PostMapping("/create")
	public ResponseEntity<Long> create(@RequestBody CreateFolderRequest request) {
		Folder folder = folderService.create(request.name(), request.parentId());
		return ResponseEntity.ok(folder.getId());
	}

	@GetMapping("/{id}")
	public ResponseEntity<Folder> get(@PathVariable Long id) {
		Folder folder = folderService.get(id);
		return ResponseEntity.ok(folder);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		folderService.delete(id);
		return ResponseEntity.noContent().build();
	}
}


