const express = require("express");
const router = express.Router();
const {
  createTask, getTasks, getTaskStats, getTaskById, updateTask, deleteTask
} = require("../controllers/taskController");

router.route("/").post(createTask).get(getTasks);
router.get("/stats", getTaskStats);
router.route("/:id").get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
