import { createBrowserRouter } from "react-router";
import { Login } from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import { DriveRecording } from "./components/DriveRecording";
import { History } from "./components/History";
import { Stats } from "./components/Stats";
import { Root } from "./components/Root";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Login },
      { path: "dashboard", Component: Dashboard },
      { path: "drive", Component: DriveRecording },
      { path: "history", Component: History },
      { path: "stats", Component: Stats },
    ],
  },
]);
