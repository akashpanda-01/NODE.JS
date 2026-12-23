const express = require("express");
const userRouter = express.Router();
const ConnectionRequest = require("../models/connectionRequest");
const { userAuth } = require("../auth");

const USER_SAFE_DATA = "firstName lastName about age gender";

userRouter.get("/user/requests/recived", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequest = await ConnectionRequest.find({
      toUserId: loggedInUser._id,
      status: "interested",
    }).populate("fromUserId", USER_SAFE_DATA);

    if (!connectionRequest) {
      return res.status(404).json({ message: "Connection Request Not found" });
    }
    res.json({ message: "Data Fetched SuccessFully", data: connectionRequest });
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ message: "Something Went Wrong", err: err.message });
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequests = await ConnectionRequest.find({
      $or: [
        { formUserId: loggedInUser._id, status: "accepted" },
        { toUserId: loggedInUser._id, status: "accepted" },
      ],
    }).populate("fromUserId", USER_SAFE_DATA);

    const data = connectionRequests.map((row) =>{
      if(row.fromUserId._id.toString() === loggedInUser._id.toString()){
        return row.toUserId;
      };
      return row.fromUserId;
    });
    
    res.json(data);
  } catch (error) {
    console.log(err);
    return res
      .status(400)
      .json({ message: "Something Went Wrong", err: err.message });
  }
});

module.exports = { userRouter };
