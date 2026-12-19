import { Router, type IRouter } from "express";
import { GetReadingListResponse } from "@workspace/api-zod";
import { getReadingList, warmReadingListCache } from "../lib/reading-list";

const router: IRouter = Router();

warmReadingListCache();

router.get("/reading-list", async (req, res): Promise<void> => {
  const { result, failedSources } = await getReadingList();

  if (result.feedCount + result.searchFallbackCount === 0) {
    req.log.error(
      { failedSourceCount: failedSources.length },
      "All engineering blog sources failed",
    );
    res.status(503).json({
      error: "Engineering blog feeds and news search are temporarily unavailable.",
    });
    return;
  }

  if (failedSources.length > 0) {
    req.log.warn(
      { failedSourceCount: failedSources.length },
      "Some engineering blog sources could not be reached",
    );
  }

  res.setHeader("Cache-Control", "no-store");
  res.json(GetReadingListResponse.parse(result));
});

export default router;
