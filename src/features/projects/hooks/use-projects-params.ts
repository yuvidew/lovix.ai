import { projectsParams } from "../params";
import { useQueryStates } from "nuqs";

export const useProjectsParams = () => {
    return useQueryStates(projectsParams);
}