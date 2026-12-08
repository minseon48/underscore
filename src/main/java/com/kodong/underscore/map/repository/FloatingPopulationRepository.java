package com.kodong.underscore.map.repository;

import com.kodong.underscore.map.entity.AdministrativeDistrict;
import com.kodong.underscore.map.entity.FloatingPopulation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FloatingPopulationRepository extends JpaRepository<FloatingPopulation,Long> {
    Optional<FloatingPopulation> findByStandardYearQuarterCodeAndAdministrativeDistrict(String standardYearQuarterCode, AdministrativeDistrict administrativeDistrictCode);
    Page<FloatingPopulation> findByStandardYearQuarterCode(String standardYearQuarterCode, Pageable pageable);
    List<FloatingPopulation> findAllByStandardYearQuarterCodeOrderByTotFlpopCoAsc(String standardYearQuarterCode);

    // 리포트 비교용: [행정동 id, 자치구, 총 유동인구]
    @Query("""
            SELECT d.id, d.siGunGu, f.totFlpopCo
            FROM FloatingPopulation f JOIN f.administrativeDistrict d
            WHERE f.standardYearQuarterCode = :quarterCode
            """)
    List<Object[]> findDistrictTotals(@Param("quarterCode") String quarterCode);

}
