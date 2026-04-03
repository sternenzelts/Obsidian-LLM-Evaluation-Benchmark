import { FC } from "react";
import { EvalData, StrategyKey } from "../types";
import { S, STRATS, TASKS, STRAT_LABEL } from "../constants";
import { getCell, getMetricVal } from "../utils";
import { Card, CardTitle } from "./Shared";

export const Report: FC<{ data: EvalData }> = ({ data }) => {
  // 1. Find Top Performer (Avg Composite)
  let topStrat: StrategyKey = "zero_shot";
  let maxAvg = -1;
  STRATS.forEach(s => {
    let sum = 0, n = 0;
    TASKS.forEach(tk => { const v = getMetricVal(getCell(data, tk, s), "composite"); if (v !== null) { sum += v; n++; } });
    const avg = n ? sum / n : 0;
    if (avg > maxAvg) { maxAvg = avg; topStrat = s; }
  });

  // 2. Find Efficiency Leader (Score / Cost)
  let effStrat: StrategyKey = "zero_shot";
  let maxEff = -1;
  STRATS.forEach(s => {
    let scoreSum = 0, costSum = 0, n = 0;
    TASKS.forEach(tk => {
      const c = getCell(data, tk, s);
      if (c) { scoreSum += c.metrics.rubric.composite; costSum += c.cost_usd; n++; }
    });
    const eff = costSum > 0 ? scoreSum / costSum : 0;
    if (eff > maxEff) { maxEff = eff; effStrat = s; }
  });

  // 3. Find Accuracy Champ (Avg SBERT)
  let accStrat: StrategyKey = "zero_shot";
  let maxAcc = -1;
  STRATS.forEach(s => {
    let sum = 0, n = 0;
    TASKS.forEach(tk => { const v = getMetricVal(getCell(data, tk, s), "sbert_similarity"); if (v !== null) { sum += v; n++; } });
    const avg = n ? sum / n : 0;
    if (avg > maxAcc) { maxAcc = avg; accStrat = s; }
  });

  return (
    <Card style={{ marginBottom: 20, borderLeft: `4px solid ${S.accent}` }}>
      <CardTitle>Evaluation Conclusion & Report</CardTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginTop: 10 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: S.text3, textTransform: "uppercase", marginBottom: 4 }}>Top Performer</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: S.accent }}>{STRAT_LABEL[topStrat]}</div>
          <div style={{ fontSize: 11, color: S.text2, marginTop: 2 }}>Achieved highest overall composite score of {maxAvg.toFixed(2)}/5.00.</div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: S.text3, textTransform: "uppercase", marginBottom: 4 }}>Most Cost-Efficient</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: S.accent }}>{STRAT_LABEL[effStrat]}</div>
          <div style={{ fontSize: 11, color: S.text2, marginTop: 2 }}>Best performance ratio relative to API expenditure.</div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: S.text3, textTransform: "uppercase", marginBottom: 4 }}>Accuracy Leader</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: S.accent }}>{STRAT_LABEL[accStrat]}</div>
          <div style={{ fontSize: 11, color: S.text2, marginTop: 2 }}>Highest semantic similarity (SBERT) to reference answers.</div>
        </div>
      </div>
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${S.border}`, fontSize: 12, lineHeight: 1.6, color: S.text2 }}>
        <strong>Summary Recommendation:</strong> Based on the data, the <strong>{STRAT_LABEL[topStrat]}</strong> strategy provides the most balanced results for the <strong>{data.metadata.model}</strong> model. 
        {topStrat === effStrat ? " It is also exceptionally cost-effective, making it the clear choice for production deployment." : ` While ${STRAT_LABEL[effStrat]} is cheaper, the quality boost from ${STRAT_LABEL[topStrat]} justifies the additional cost.`}
      </div>
    </Card>
  );
};
