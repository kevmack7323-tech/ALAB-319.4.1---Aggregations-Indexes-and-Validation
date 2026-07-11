import express from "express";
import db from "../db/conn.mjs";

const router = express.Router();

// GET /grades
router.get("/", async (req, res) => {
  try {
    const grades = await db.collection("grades").find({}).limit(20).toArray();
    res.json(grades);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /grades/stats
router.get("/stats", async (req, res) => {
  try {
    const pipeline = [
      {
        $project: {
          homework: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$scores",
                  as: "s",
                  cond: { $eq: ["$$s.type", "homework"] }
                }
              },
              0
            ]
          },
          quiz: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$scores",
                  as: "s",
                  cond: { $eq: ["$$s.type", "quiz"] }
                }
              },
              0
            ]
          },
          exam: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$scores",
                  as: "s",
                  cond: { $eq: ["$$s.type", "exam"] }
                }
              },
              0
            ]
          }
        }
      },
      {
        $project: {
          weighted_average: {
            $add: [
              { $multiply: ["$homework.score", 0.1] },
              { $multiply: ["$quiz.score", 0.3] },
              { $multiply: ["$exam.score", 0.6] }
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          total_learners: { $sum: 1 },
          above_70: {
            $sum: {
              $cond: [{ $gt: ["$weighted_average", 70] }, 1, 0]
            }
          }
        }
      },
      {
        $project: {
          total_learners: 1,
          above_70: 1,
          percent_above_70: {
            $multiply: [
              { $divide: ["$above_70", "$total_learners"] },
              100
            ]
          }
        }
      }
    ];

    const result = await db.collection("grades").aggregate(pipeline).toArray();
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET /grades/stats/:id
router.get("/stats/:id", async (req, res) => {
  try {
    const classId = parseInt(req.params.id);

    const pipeline = [
      { $match: { class_id: classId } },

      //homework quiz exam scores
      {
        $project: {
          homework: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$scores",
                  as: "s",
                  cond: { $eq: ["$$s.type", "homework"] }
                }
              },
              0
            ]
          },
          quiz: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$scores",
                  as: "s",
                  cond: { $eq: ["$$s.type", "quiz"] }
                }
              },
              0
            ]
          },
          exam: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$scores",
                  as: "s",
                  cond: { $eq: ["$$s.type", "exam"] }
                }
              },
              0
            ]
          }
        }
      },
      {
        $project: {
          weighted_average: {
            $add: [
              { $multiply: ["$homework.score", 0.1] },
              { $multiply: ["$quiz.score", 0.3] },
              { $multiply: ["$exam.score", 0.6] }
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          total_learners: { $sum: 1 },
          above_70: {
            $sum: {
              $cond: [{ $gt: ["$weighted_average", 70] }, 1, 0]
            }
          }
        }
      },
      {
        $project: {
          total_learners: 1,
          above_70: 1,
          percent_above_70: {
            $multiply: [
              { $divide: ["$above_70", "$total_learners"] },
              100
            ]
          }
        }
      }
    ];

    const result = await db.collection("grades").aggregate(pipeline).toArray();
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
