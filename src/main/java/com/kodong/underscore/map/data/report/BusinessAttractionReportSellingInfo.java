package com.kodong.underscore.map.data.report;

import com.kodong.underscore.map.entity.Selling;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;


@Data
public class BusinessAttractionReportSellingInfo {
    private BigDecimal thisMonthSellingAmount;
    private long thisMonthSellingCount;
    private long midweekSellingCount;
    private long weekendSellingCount;
    private long mondaySellingCount;
    private long tuesdaySellingCount;
    private long wednesdaySellingCount;
    private long thursdaySellingCount;
    private long fridaySellingCount;
    private long saturdaySellingCount;
    private long sundaySellingCount;
    private long maleSellingCount;
    private long femaleSellingCount;
    private long ageGrade10SellingCount;
    private long ageGrade20SellingCount;
    private long ageGrade30SellingCount;
    private long ageGrade40SellingCount;
    private long ageGrade50SellingCount;
    private long ageGrade60AndAboveSellingCount;

    // 금액 기준 분포 (건수보다 "누가 돈을 쓰는지"를 더 잘 보여줌)
    private BigDecimal midweekSellingAmount;
    private BigDecimal weekendSellingAmount;
    // 요일별 매출액: 월 ~ 일
    private BigDecimal[] dayOfWeekSellingAmounts;
    // 시간대별 매출액: 00~06, 06~11, 11~14, 14~17, 17~21, 21~24
    private BigDecimal[] timeZoneSellingAmounts;
    // 시간대별 매출 건수: 00~06, 06~11, 11~14, 14~17, 17~21, 21~24
    private long[] timeZoneSellingCounts;
    private BigDecimal maleSellingAmount;
    private BigDecimal femaleSellingAmount;
    // 연령대별 매출액: 10대 ~ 60대 이상
    private BigDecimal[] ageGradeSellingAmounts;

    @Builder
    public BusinessAttractionReportSellingInfo(Selling selling){
        this.thisMonthSellingAmount = selling.getThisMonthSellingAmt();
        this.thisMonthSellingCount = selling.getThisMonthSellingCount();
        this.midweekSellingCount = selling.getMidweekSellingCount();
        this.weekendSellingCount = selling.getWeekendSellingCount();
        this.mondaySellingCount = selling.getMonSellingCount();
        this.tuesdaySellingCount = selling.getTuesSellingCount();
        this.wednesdaySellingCount = selling.getWedSellingCount();
        this.thursdaySellingCount = selling.getThurSellingCount();
        this.fridaySellingCount = selling.getFriSellingCount();
        this.saturdaySellingCount = selling.getSatSellingCount();
        this.sundaySellingCount = selling.getSunSellingCount();
        this.maleSellingCount = selling.getMlSellingCount();
        this.femaleSellingCount = selling.getFmlSellingCount();
        this.ageGrade10SellingCount = selling.getAgeGrade10SellingCount();
        this.ageGrade20SellingCount = selling.getAgeGrade20SellingCount();
        this.ageGrade30SellingCount = selling.getAgeGrade30SellingCount();
        this.ageGrade40SellingCount = selling.getAgeGrade40SellingCount();
        this.ageGrade50SellingCount = selling.getAgeGrade50SellingCount();
        this.ageGrade60AndAboveSellingCount = selling.getAgeGrade60AboveSellingCount();

        this.midweekSellingAmount = selling.getMidweekSellingAmt();
        this.weekendSellingAmount = selling.getWeekendSellingAmt();
        this.dayOfWeekSellingAmounts = new BigDecimal[]{
                selling.getMonSellingAmt(), selling.getTuesSellingAmt(), selling.getWedSellingAmt(),
                selling.getThurSellingAmt(), selling.getFriSellingAmt(), selling.getSatSellingAmt(),
                selling.getSunSellingAmt(),
        };
        this.timeZoneSellingAmounts = new BigDecimal[]{
                selling.getTmzon0006SellingAmt(), selling.getTmzon0611SellingAmt(), selling.getTmzon1114SellingAmt(),
                selling.getTmzon1417SellingAmt(), selling.getTmzon1721SellingAmt(), selling.getTmzon2124SellingAmt(),
        };
        this.timeZoneSellingCounts = new long[]{
                selling.getTmzon0006SellingCount(), selling.getTmzon0611SellingCount(), selling.getTmzon1114SellingCount(),
                selling.getTmzon1417SellingCount(), selling.getTmzon1721SellingCount(), selling.getTmzon2124SellingCount(),
        };
        this.maleSellingAmount = selling.getMlSellingAmt();
        this.femaleSellingAmount = selling.getFmlSellingAmt();
        this.ageGradeSellingAmounts = new BigDecimal[]{
                selling.getAgeGrade10SellingAmt(), selling.getAgeGrade20SellingAmt(), selling.getAgeGrade30SellingAmt(),
                selling.getAgeGrade40SellingAmt(), selling.getAgeGrade50SellingAmt(), selling.getAgeGrade60AboveSellingAmt(),
        };
    }

}
