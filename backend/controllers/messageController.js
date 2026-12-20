import { Conversation } from "../models/conversationModel.js";
import { Message } from "../models/messageModel.js";

export const sendMessage = async(req,res) => {

    try{
        const senderId = req.id;
        const reciverId = req.params.id;
        const { message } = req.body;

        let gotConversation = await Conversation.findOne({
            participants: {$all : [senderId , reciverId]}
        })

        if(!gotConversation){
            gotConversation = await Conversation.create({
                participants: [senderId, reciverId]
            })
        }


        const newMessage = await Message.create({
            senderId,
            reciverId,
            message
        })


        if(newMessage){
            gotConversation.messages.push(newMessage._id);
        }

        await gotConversation.save()

        return res.status(201).json(newMessage);

        // SOCKET IO


    }
    catch(error){
        console.log(`error : ${error.message}`)

        return res.status(400).json({
            message : `internal server error`
        })
    }

}


export const getMessage = async (req,res) => {

    try{

        const reciverId = req.params.id;
        const senderId = req.id;
        const conversation = await Conversation.findOne({
            participants: {$all : [senderId, reciverId]}
        }).populate("messages")

        
        return res.status(200).json(conversation?.messages || [])

    }
    catch(error){

        console.log(`message : ${error.message}`)

        res.status(500).json({
            message : "internal server error"
        })

    }

}