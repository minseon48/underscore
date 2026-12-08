package com.kodong.underscore.map.repository;

import com.kodong.underscore.map.entity.AdministrativeDistrict;
import com.kodong.underscore.map.entity.IncomeConsumption;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncomeConsumptionRepository extends JpaRepository<IncomeConsumption,Long> {
    Optional<IncomeConsumption> findByStandardYearQuarterCodeAndAdministrativeDistrict(String standardYearQuarterCode, AdministrativeDistrict administrativeDistrict);
    Page<IncomeConsumption> findByStandardYearQuarterCode(String standardYearQuarterCode, Pageable pageable);
    List<IncomeConsumption> findAllByStandardYearQuarterCodeOrderByFoodExpenditureAmountAsc(String standardYearQuarterCode);

    // 리포트 비교용: [행정동 id, 자치구, 총 지출액]
    @Query("""
            SELECT d.id, d.siGunGu, i.totalExpenditureAmount
            FROM IncomeConsumption i JOIN i.administrativeDistrict d
            WHERE i.standardYearQuarterCode = :quarterCode
            """)
    List<Object[]> findDistrictTotals(@Param("quarterCode") String quarterCode);

}
