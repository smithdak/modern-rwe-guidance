import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
                                                          
import { resolveSkillBaseDir } from "../core/data-dir.mjs";

                       
              
             
               
                
                 

                             
             
                      
                         
                       
                        
                       
                     
                             
                       
                     
 

export function loadGuideEntries(baseDir         = resolveSkillBaseDir())               {
  const guidesJsonPath = path.join(baseDir, "gen", "guides.json");
  if (!existsSync(guidesJsonPath)) {
    throw new Error(
      `Missing compiled guides catalog at ${guidesJsonPath}. Run "npm run build" first.`,
    );
  }
  return JSON.parse(readFileSync(guidesJsonPath, "utf8"))                ;
}

export function readGuideMarkdown(
  entry            ,
  baseDir         = resolveSkillBaseDir(),
)         {
  const guidePath = path.join(baseDir, "guides", entry.category, `${entry.id}.md`);
  if (!existsSync(guidePath)) {
    throw new Error(`Missing compiled guide file: ${guidePath}`);
  }
  return readFileSync(guidePath, "utf8");
}

export function filterGuideEntries(
  entries                       ,
  options   
                                   
                                  
    = {},
)               {
  const catSet =
    options.categories && options.categories.length > 0
      ? new Set(options.categories)
      : null;

  return entries.filter((entry) => {
    if (!options.includeExperimental && entry.experimentalGuide) {
      return false;
    }
    if (catSet && !catSet.has(entry.category)) {
      return false;
    }
    return true;
  });
}
