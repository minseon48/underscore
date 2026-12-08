package com.kodong.underscore.map.data.report;

import com.kodong.underscore.map.entity.IncomeConsumption;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BusinessAttractionReportIncomeConsumptionInfo {
    private String incomeSectionCode;
    private BigDecimal totalExpenditureAmount;
    private BigDecimal groceriesExpenditureAmount;
    private BigDecimal clothesFootwearExpenditureAmount;
    private BigDecimal leisureSpecialExpenditureAmount;
    private BigDecimal medicalCarePharmacyExpenditureAmount;
    private BigDecimal transportExpenditureAmount;
    private BigDecimal educationExpenditureAmount;
    private BigDecimal pleasureExpenditureAmount;
    private BigDecimal leisureCultureExpenditureAmount;
    private BigDecimal etcExpenditureAmount;
    private BigDecimal foodExpenditureAmount;

    @Builder
    public BusinessAttractionReportIncomeConsumptionInfo(IncomeConsumption incomeConsumption) {
        this.incomeSectionCode = incomeConsumption.getIncomeSectionCode();
        this.totalExpenditureAmount = incomeConsumption.getTotalExpenditureAmount();
        this.groceriesExpenditureAmount = incomeConsumption.getGroceriesExpenditureAmount();
        this.clothesFootwearExpenditureAmount = incomeConsumption.getClothesFootwearExpenditureAmount();
        this.leisureSpecialExpenditureAmount = incomeConsumption.getLeisureSpecialExpenditureAmount();
        this.medicalCarePharmacyExpenditureAmount = incomeConsumption.getMedicalCarePharmacyExpenditureAmount();
        this.transportExpenditureAmount = incomeConsumption.getTransportExpenditureAmount();
        this.educationExpenditureAmount = incomeConsumption.getEducationExpenditureAmount();
        this.pleasureExpenditureAmount = incomeConsumption.getPleasureExpenditureAmount();
        this.leisureCultureExpenditureAmount = incomeConsumption.getLeisureCultureExpenditureAmount();
        this.etcExpenditureAmount = incomeConsumption.getEtcExpenditureAmount();
        this.foodExpenditureAmount = incomeConsumption.getFoodExpenditureAmount();
    }
}
