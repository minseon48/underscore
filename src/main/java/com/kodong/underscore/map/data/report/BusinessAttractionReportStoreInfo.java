package com.kodong.underscore.map.data.report;

import com.kodong.underscore.map.entity.Store;
import lombok.Builder;
import lombok.Data;

@Data
public class BusinessAttractionReportStoreInfo {
    private int similarIndustryStoreCount;
    private double openingBusinessRate;
    private int openingBusinessStoreCount;
    private double closingBusinessRate;
    private int closingBusinessStoreCount;
    private int storeCount;
    private int franchiseStoreCount;

    @Builder
    public BusinessAttractionReportStoreInfo(Store store){
        this.similarIndustryStoreCount = store.getSimilarIndustryStoreCount();
        this.openingBusinessRate = store.getOpeningBusinessRate();
        this.openingBusinessStoreCount = store.getOpeningBusinessStoreCount();
        this.closingBusinessRate = store.getClosingBusinessRate();
        this.closingBusinessStoreCount = store.getClosingBusinessStoreCount();
        this.storeCount = store.getStoreCount();
        this.franchiseStoreCount = store.getFranchiseStoreCount();
    }
}
