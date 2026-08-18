import { configureStore } from "@reduxjs/toolkit";

import developerReducer from "@/store/features/developers/developer-slice";
import graphReducer from "@/store/features/graph/graph-slice";
import projectReducer from "@/store/features/projects/project-slice";
import technologyReducer from "@/store/features/technologies/technology-slice";

/**
 * A factory rather than a module-level singleton: a shared store instance would
 * leak one request's state into the next on a warm server instance.
 */
export const makeStore = () =>
  configureStore({
    reducer: {
      developers: developerReducer,
      graph: graphReducer,
      projects: projectReducer,
      technologies: technologyReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
