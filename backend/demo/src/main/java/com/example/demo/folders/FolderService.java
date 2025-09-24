package com.example.demo.folders;

import com.example.demo.user.User;
import com.example.demo.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FolderService {

	private final FolderRepository folderRepository;
	private final UserRepository userRepository;

	public FolderService(FolderRepository folderRepository, UserRepository userRepository) {
		this.folderRepository = folderRepository;
		this.userRepository = userRepository;
	}

	@Transactional
	public Folder create(String name, Long parentId) {
		User owner = getCurrentUser();
		Folder folder = new Folder();
		folder.setName(name);
		folder.setOwner(owner);
		if (parentId != null) {
			Folder parent = folderRepository.findById(parentId).orElseThrow();
			if (!parent.getOwner().getId().equals(owner.getId())) {
				throw new RuntimeException("Access denied");
			}
			folder.setParentFolder(parent);
		}
		return folderRepository.save(folder);
	}

	@Transactional(readOnly = true)
	public Folder get(Long id) {
		Folder folder = folderRepository.findById(id).orElseThrow();
		User owner = getCurrentUser();
		if (!folder.getOwner().getId().equals(owner.getId())) {
			throw new RuntimeException("Access denied");
		}
		return folder;
	}

	@Transactional
	public void delete(Long id) {
		Folder folder = folderRepository.findById(id).orElseThrow();
		User owner = getCurrentUser();
		if (!folder.getOwner().getId().equals(owner.getId())) {
			throw new RuntimeException("Access denied");
		}
		folderRepository.delete(folder);
	}

	private User getCurrentUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		String username = auth.getName();
		return userRepository.findByUsername(username).orElseThrow();
	}
}


