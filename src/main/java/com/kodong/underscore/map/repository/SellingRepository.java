package com.kodong.underscore.map.repository;

import com.kodong.underscore.map.entity.AdministrativeDistrict;
import com.kodong.underscore.map.entity.Selling;
import com.kodong.underscore.map.entity.ServiceIndustry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SellingRepository extends JpaRepository<Selling,Long> {
    Optional<Selling> findByStandardYearQuarterCodeAndAdministrativeDistrictAndServiceIndustry(
            String standardYearQuarterCode, AdministrativeDistrict administrativeDistrict, ServiceIndustry serviceIndustry
    );

    Page<Selling> findByStandardYearQuarterCode(String standardYearQuarterCode, Pageable pageable);

    List<Selling> findAllByServiceIndustryAndStandardYearQuarterCodeOrderByThisMonthSellingAmt(ServiceIndustry serviceIndustry, String standardYearQuarterCode);

    // 리포트 비교용: [행정동 id, 자치구, 추정 매출액]
    @Query("""
            SELECT d.id, d.siGunGu, s.thisMonthSellingAmt
            FROM Selling s JOIN s.administrativeDistrict d
            WHERE s.standardYearQuarterCode = :quarterCode AND s.serviceIndustry = :serviceIndustry
            """)
    List<Object[]> findDistrictSellingAmounts(@Param("quarterCode") String quarterCode,
                                              @Param("serviceIndustry") ServiceIndustry serviceIndustry);

}
