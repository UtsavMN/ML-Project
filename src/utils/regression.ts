import { FarmerRecord, RegressionModelResult, CoefficientEstimate } from "../types";

// Matrix inversion using Gauss-Jordan elimination
function invertMatrix(A: number[][]): number[][] {
  const n = A.length;
  const M: number[][] = [];
  for (let i = 0; i < n; i++) {
    const row = [...A[i]];
    for (let j = 0; j < n; j++) {
      row.push(j === i ? 1 : 0);
    }
    M.push(row);
  }

  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(M[k][i]) > Math.abs(M[maxRow][i])) {
        maxRow = k;
      }
    }
    const temp = M[i];
    M[i] = M[maxRow];
    M[maxRow] = temp;

    const pivot = M[i][i];
    if (Math.abs(pivot) < 1e-15) {
      // If singular, add slightly more damping and try again or throw a robust fallback
      throw new Error("Matrix is near-singular");
    }

    for (let j = i; j < 2 * n; j++) {
      M[i][j] /= pivot;
    }

    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = M[k][i];
        for (let j = i; j < 2 * n; j++) {
          M[k][j] -= factor * M[i][j];
        }
      }
    }
  }

  const inv: number[][] = [];
  for (let i = 0; i < n; i++) {
    inv.push(M[i].slice(n));
  }
  return inv;
}

// Two-tailed p-value approximation from Z-score
export function pValueFromZ(z: number): number {
  if (isNaN(z) || !isFinite(z)) return 1.0;
  const absZ = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * absZ);
  const d = 0.39894228 * Math.exp(-absZ * Math.abs(z) / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return Math.min(1.0, Math.max(0.0, 2 * p));
}

// Predict probability vector [Mandi, Private, FPO] for given features & raw coefficients
export function predictProbabilities(
  features: number[], // [1, dist, perish, scale, priceDiff]
  betaP: number[],    // coefficients for Private Trader
  betaF: number[]     // coefficients for FPO
): [number, number, number] {
  const zP = betaP.reduce((sum, val, idx) => sum + val * features[idx], 0);
  const zF = betaF.reduce((sum, val, idx) => sum + val * features[idx], 0);

  // Exp-sum trick to prevent overflow
  const maxZ = Math.max(0, zP, zF);
  const expM = Math.exp(-maxZ);
  const expP = Math.exp(zP - maxZ);
  const expF = Math.exp(zF - maxZ);

  const sumExp = expM + expP + expF;
  return [expM / sumExp, expP / sumExp, expF / sumExp];
}

// Fits Multinomial Logistic Regression using Newton-Raphson
export function runMultinomialRegression(
  farmers: FarmerRecord[]
): RegressionModelResult | null {
  const n = farmers.length;
  if (n < 20) return null; // Protect against tiny dataset fits

  // Predictor names
  const varNames = ["Intercept", "Distance (km)", "Perishability", "Scale (tons)", "Price Diff (INR)"];
  
  // Predictors matrix X
  const X: number[][] = [];
  const Y: number[] = [];

  // Compute stats for continuous feature standardization to make solver extremely stable
  let sumDist = 0, sumScale = 0, sumPriceDiff = 0;
  farmers.forEach(f => {
    sumDist += f.distance;
    sumScale += f.scale;
    sumPriceDiff += f.priceDiff;
  });
  const meanDist = sumDist / n;
  const meanScale = sumScale / n;
  const meanPriceDiff = sumPriceDiff / n;

  let sqDistComp = 0, sqScaleComp = 0, sqPriceDiffComp = 0;
  farmers.forEach(f => {
    sqDistComp += (f.distance - meanDist) ** 2;
    sqScaleComp += (f.scale - meanScale) ** 2;
    sqPriceDiffComp += (f.priceDiff - meanPriceDiff) ** 2;
  });
  // Standard deviations (ensure non-zero)
  const sdDist = Math.max(1e-3, Math.sqrt(sqDistComp / (n - 1)));
  const sdScale = Math.max(1e-3, Math.sqrt(sqScaleComp / (n - 1)));
  const sdPriceDiff = Math.max(1e-3, Math.sqrt(sqPriceDiffComp / (n - 1)));

  // Build standardized design matrix
  farmers.forEach(f => {
    X.push([
      1.0, // Intercept
      (f.distance - meanDist) / sdDist,
      f.perishability, // binary, leave as is
      (f.scale - meanScale) / sdScale,
      (f.priceDiff - meanPriceDiff) / sdPriceDiff
    ]);
    Y.push(f.channel);
  });

  const M = 5; // number of features
  const K = 3; // number of classes (0: Mandi, 1: Private, 2: FPO)
  const numBeta = M * (K - 1); // 10 parameters in total

  // Initialize parameters beta = [beta_1_0..4 , beta_2_0..4] with 0
  let beta = new Array(numBeta).fill(0.0);

  // Null Log-Likelihood (intercept-only model)
  // Let's count channel choices
  const counts = [0, 0, 0];
  Y.forEach(y => counts[y]++);
  let nullLogLikelihood = 0;
  for (let c = 0; c < 3; c++) {
    if (counts[c] > 0) {
      nullLogLikelihood += counts[c] * Math.log(counts[c] / n);
    }
  }

  const maxIterations = 20;
  const convergenceTolerance = 1e-6;
  let converged = false;
  let iter = 0;

  for (iter = 0; iter < maxIterations; iter++) {
    const betaP = beta.slice(0, 5);
    const betaF = beta.slice(5, 10);

    // Compute Probabilities P_i,k for all farmers
    const prob: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      prob.push(predictProbabilities(X[i], betaP, betaF));
    }

    // Compute Gradient vector (len 10)
    const g = new Array(numBeta).fill(0.0);
    for (let i = 0; i < n; i++) {
      const xi = X[i];
      const p1 = prob[i][1];
      const p2 = prob[i][2];

      const t1 = Y[i] === 1 ? 1 : 0;
      const t2 = Y[i] === 2 ? 1 : 0;

      for (let m = 0; m < M; m++) {
        g[m] += (t1 - p1) * xi[m];
        g[5 + m] += (t2 - p2) * xi[m];
      }
    }

    // Check convergence on the gradient norm
    const gradNorm = Math.sqrt(g.reduce((sum, val) => sum + val * val, 0)) / n;
    if (gradNorm < convergenceTolerance) {
      converged = true;
      break;
    }

    // Compute Hessian matrix (10x10)
    const H = Array.from({ length: numBeta }, () => new Array(numBeta).fill(0.0));
    for (let i = 0; i < n; i++) {
      const xi = X[i];
      const p1 = prob[i][1];
      const p2 = prob[i][2];

      // Block H11: -p1 * (1 - p1) * xi * xi^T
      // Block H22: -p2 * (1 - p2) * xi * xi^T
      // Block H12/H21: p1 * p2 * xi * xi^T
      const w11 = -p1 * (1.0 - p1);
      const w22 = -p2 * (1.0 - p2);
      const w12 = p1 * p2;

      for (let r = 0; r < M; r++) {
        for (let c = 0; c < M; c++) {
          const x_rc = xi[r] * xi[c];
          H[r][c] += w11 * x_rc;
          H[5 + r][5 + c] += w22 * x_rc;
          H[r][5 + c] += w12 * x_rc;
          H[5 + r][c] += w12 * x_rc;
        }
      }
    }

    // Apply damping (Levenberg-Marquardt style) to ensure strong positive-definiteness & invertibility
    const damping = 1e-2;
    for (let d = 0; d < numBeta; d++) {
      H[d][d] -= damping; // subtracted because H is negative definite (maximizing log likelihood)
    }

    // Solve for step direction: H * delta = -g -> (-H) * delta = g
    // Negative Hessian -H
    const negH = H.map(row => row.map(v => -v));

    let delta: number[];
    try {
      // Invert negH to solve delta = (negH)^-1 * g
      const invNegH = invertMatrix(negH);
      delta = new Array(numBeta).fill(0.0);
      for (let r = 0; r < numBeta; r++) {
        for (let c = 0; c < numBeta; c++) {
          delta[r] += invNegH[r][c] * g[c];
        }
      }
    } catch {
      // Fallback to scaled gradient step if Hessian is singuler
      console.warn("Hessian inversion failed, falling back to gradient step");
      const learningRate = 0.05 / (iter + 1);
      delta = g.map(v => v * learningRate);
    }

    // Limit step size to avoid extreme divergence
    const maxStep = 1.0;
    const stepNorm = Math.sqrt(delta.reduce((sum, v) => sum + v * v, 0));
    if (stepNorm > maxStep) {
      delta = delta.map(v => (v / stepNorm) * maxStep);
    }

    // Update beta
    beta = beta.map((b_val, idx) => b_val + delta[idx]);
  }

  // Calculate final fitted Log-Likelihood
  const finalBetaP = beta.slice(0, 5);
  const finalBetaF = beta.slice(5, 10);
  let fittedLogLikelihood = 0;
  for (let i = 0; i < n; i++) {
    const p = predictProbabilities(X[i], finalBetaP, finalBetaF);
    fittedLogLikelihood += Math.log(p[Y[i]] + 1e-15);
  }

  // Calculate final Covariance matrix to extract Standard Errors
  let standardErrors = new Array(numBeta).fill(0.1);
  try {
    const finalH = Array.from({ length: numBeta }, () => new Array(numBeta).fill(0.0));
    for (let i = 0; i < n; i++) {
      const xi = X[i];
      const p = predictProbabilities(xi, finalBetaP, finalBetaF);
      const p1 = p[1];
      const p2 = p[2];
      const w11 = -p1 * (1.0 - p1);
      const w22 = -p2 * (1.0 - p2);
      const w12 = p1 * p2;

      for (let r = 0; r < M; r++) {
        for (let c = 0; c < M; c++) {
          const x_rc = xi[r] * xi[c];
          finalH[r][c] += w11 * x_rc;
          finalH[5 + r][5 + c] += w22 * x_rc;
          finalH[r][5 + c] += w12 * x_rc;
          finalH[5 + r][c] += w12 * x_rc;
        }
      }
    }
    // Add small regularization shift to prevent division by zero
    for (let d = 0; d < numBeta; d++) finalH[d][d] -= 1e-4;

    const negFinalH = finalH.map(row => row.map(v => -v));
    const covariance = invertMatrix(negFinalH);
    for (let d = 0; d < numBeta; d++) {
      standardErrors[d] = Math.max(1e-4, Math.sqrt(covariance[d][d]));
    }
  } catch (err) {
    console.error("Standard error calculation failed:", err);
  }

  // Un-standardize beta and standard error estimates back to original human scale!
  // Intercept adjustment needs special care.
  const rawBetaP = new Array(M).fill(0.0);
  const rawBetaF = new Array(M).fill(0.0);
  const rawSeP = new Array(M).fill(0.0);
  const rawSeF = new Array(M).fill(0.0);

  // Slopes (continuous variables normalized)
  // Feature 1: Distance
  rawBetaP[1] = finalBetaP[1] / sdDist;
  rawBetaF[1] = finalBetaF[1] / sdDist;
  rawSeP[1] = standardErrors[1] / sdDist;
  rawSeF[1] = standardErrors[6] / sdDist;

  // Feature 2: Perishability (already binary 0/1)
  rawBetaP[2] = finalBetaP[2];
  rawBetaF[2] = finalBetaF[2];
  rawSeP[2] = standardErrors[2];
  rawSeF[2] = standardErrors[7];

  // Feature 3: Scale
  rawBetaP[3] = finalBetaP[3] / sdScale;
  rawBetaF[3] = finalBetaF[3] / sdScale;
  rawSeP[3] = standardErrors[3] / sdScale;
  rawSeF[3] = standardErrors[8] / sdScale;

  // Feature 4: PriceDiff
  rawBetaP[4] = finalBetaP[4] / sdPriceDiff;
  rawBetaF[4] = finalBetaF[4] / sdPriceDiff;
  rawSeP[4] = standardErrors[4] / sdPriceDiff;
  rawSeF[4] = standardErrors[9] / sdPriceDiff;

  // Intercept (beta_0)
  rawBetaP[0] = finalBetaP[0] - (finalBetaP[1] * meanDist / sdDist) - (finalBetaP[3] * meanScale / sdScale) - (finalBetaP[4] * meanPriceDiff / sdPriceDiff);
  rawBetaF[0] = finalBetaF[0] - (finalBetaF[1] * meanDist / sdDist) - (finalBetaF[3] * meanScale / sdScale) - (finalBetaF[4] * meanPriceDiff / sdPriceDiff);
  
  // Standard Errors for Intercepts
  rawSeP[0] = standardErrors[0];
  rawSeF[0] = standardErrors[5];

  // Map to CoefficientEstimate lists
  const coefficientsPrivate: CoefficientEstimate[] = rawBetaP.map((val, idx) => {
    const se = rawSeP[idx];
    const absVal = Math.abs(val);
    const zValue = val / se;
    const pValue = pValueFromZ(zValue);
    const oddsRatio = Math.exp(val);
    
    // 95% Confidence Interval for Odds Ratio
    const ciLower = Math.exp(val - 1.96 * se);
    const ciUpper = Math.exp(val + 1.96 * se);

    return {
      variable: varNames[idx],
      beta: val,
      se,
      oddsRatio,
      zValue,
      pValue,
      ciLower,
      ciUpper
    };
  });

  const coefficientsFPO: CoefficientEstimate[] = rawBetaF.map((val, idx) => {
    const se = rawSeF[idx];
    const zValue = val / se;
    const pValue = pValueFromZ(zValue);
    const oddsRatio = Math.exp(val);
    const ciLower = Math.exp(val - 1.96 * se);
    const ciUpper = Math.exp(val + 1.96 * se);

    return {
      variable: varNames[idx],
      beta: val,
      se,
      oddsRatio,
      zValue,
      pValue,
      ciLower,
      ciUpper
    };
  });

  // Fit indices
  const pseudoR2 = 1 - fittedLogLikelihood / nullLogLikelihood;
  const aic = 2 * numBeta - 2 * fittedLogLikelihood;
  const bic = numBeta * Math.log(n) - 2 * fittedLogLikelihood;

  return {
    coefficientsPrivate,
    coefficientsFPO,
    nullLogLikelihood,
    fittedLogLikelihood,
    pseudoR2,
    aic,
    bic,
    sampleSize: n,
    converged,
    iterations: iter
  };
}
