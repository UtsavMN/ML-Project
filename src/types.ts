export interface MandiRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade: string;
  arrivalDate: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
}

export type DecisionChannel = 0 | 1 | 2; // 0: APMC Mandi, 1: Private Trader, 2: FPO

export interface FarmerRecord {
  id: string;
  distance: number;       // km to Mandi
  perishability: number;  // 0: Low, 1: High
  scale: number;          // tons produced
  priceDiff: number;      // Mandi Modal Price - Contract/Farmgate offer (INR/quintal)
  channel: DecisionChannel; // actual choice
  predictedChannel?: DecisionChannel;
  probabilities?: [number, number, number]; // [Mandi, Private, FPO]
}

export interface CoefficientEstimate {
  variable: string;
  beta: number;
  se: number;
  oddsRatio: number;
  zValue: number;
  pValue: number;
  ciLower: number; // 95% Confidence Interval Lower limit of Odds Ratio
  ciUpper: number; // 95% Confidence Interval Upper limit of Odds Ratio
}

export interface RegressionModelResult {
  coefficientsPrivate: CoefficientEstimate[];
  coefficientsFPO: CoefficientEstimate[];
  nullLogLikelihood: number;
  fittedLogLikelihood: number;
  pseudoR2: number;
  aic: number;
  bic: number;
  sampleSize: number;
  converged: boolean;
  iterations: number;
}
