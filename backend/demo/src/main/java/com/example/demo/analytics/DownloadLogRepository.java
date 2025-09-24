package com.example.demo.analytics;

import com.example.demo.files.FileEntity;
import com.example.demo.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DownloadLogRepository extends JpaRepository<DownloadLog, Long> {

	long countByFile(FileEntity file);

	@Query("select dl.file.id, count(dl) from DownloadLog dl where dl.file.owner = :owner group by dl.file.id")
	List<Object[]> countDownloadsByOwner(User owner);
}


