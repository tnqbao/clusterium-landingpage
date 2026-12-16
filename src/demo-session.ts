import { nextStage, startIds, endIds, lastStage, type Stage } from "./demo-fixture";

export type Scenario = "failure" | "restart";
export interface Session {
  stage: Stage; starts: string[]; ends: string[]; baseline: number;
  playing: boolean; settling: boolean; revision: number; scenario: Scenario;
}
export const initialSession: Session = {stage:0, starts:[], ends:[], baseline:0, playing:false, settling:false, revision:0, scenario:"failure"};
export type SessionAction =
  | {type:"step"; stage:Stage}
  | {type:"toggle"}
  | {type:"tick"; revision:number}
  | {type:"pause"}
  | {type:"reset"}
  | {type:"restart"}
  | {type:"scope"};
function reset(s:Session, scenario:Scenario, playing=false):Session {
  return {...initialSession, scenario, playing, baseline:s.baseline+1, revision:s.revision+1};
}
function move(s:Session, stage:Stage, playing:boolean):Session {
  if (stage===s.stage) return s;
  const adjacent=stage===s.stage+1;
  const starts=startIds(s.stage,stage), ends=endIds(s.stage,stage);
  return {...s, stage, starts, ends, playing:playing && stage!==lastStage,
    settling:starts.length>0 || ends.length>0, baseline:s.baseline+(adjacent?0:1), revision:s.revision+1};
}
export function sessionReducer(s:Session,a:SessionAction):Session {
  switch(a.type) {
    case "step": return s.settling ? s : move(s,a.stage,false);
    case "tick":
      if(a.revision!==s.revision) return s;
      if(s.playing && s.stage!==lastStage) return move(s,nextStage(s.stage),true);
      return s.settling ? {...s,settling:false,starts:[],ends:[],revision:s.revision+1} : s;
    case "toggle": return s.playing ? {...s,playing:false,revision:s.revision+1} : s.stage===lastStage ? reset(s,s.scenario,true) : {...s,playing:true,revision:s.revision+1};
    case "pause": return s.playing ? {...s,playing:false,revision:s.revision+1}:s;
    case "reset": return reset(s,"failure");
    case "restart": return reset(s,"restart",true);
    // A query changes the view, not the simulated Deployment lifecycle or its timer.
    case "scope": return {...s,starts:[],ends:[],baseline:s.baseline+1};
  }
}
