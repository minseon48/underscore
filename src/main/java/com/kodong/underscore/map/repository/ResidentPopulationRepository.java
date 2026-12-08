package com.kodong.underscore.map.repository;

import com.kodong.underscore.map.entity.AdministrativeDistrict;
import com.kodong.underscore.map.entity.ResidentPopulation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResidentPopulationRepository extends JpaRepository<ResidentPopulation,Long> {
    Optional<ResidentPopulation> findByStandardYearQuarterCodeAndAdministrativeDistrict(String standardYearQuarterCode, AdministrativeDistrict district);
    List<ResidentPopulation> findAllByStandardYearQuarterCodeOrderByTotalRepopCountAsc(String standardYearQuarterCode);

    // 리포트 비교용: [행정동 id, 자치구, 총 상주인구]
    @Query("""
            SELECT d.id, d.siGunGu, r.totalRepopCount
            FROM ResidentPopulation r JOIN r.administrativeDistrict d
            WHERE r.standardYearQuarterCode = :quarterCode
            """)
    List<Object[]> findDistrictTotals(@Param("quarterCode") String quarterCode);
    Page<ResidentPopulation> findByStandardYearQuarterCode(String standardYearQuarterCode, Pageable pageable);


}
