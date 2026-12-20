import React from "react";

const OtherUser = () =>{
    return (
        <div className="flex gp-2 items-center hover:bg-inc-200 rounded p-2 cursor-pointer">
            <div className="avatar online">
                <div className="w-12 rounded-full">
                    <img src="profile phot" alt="" />
                </div>
                <div className="flex flex-col flex-1">
                    <div className="flex justify-between gap-2">
                        <p>name</p>
                    </div>
                </div>
            </div>
            <div className="divider ny-0 py-0 h-1">
            </div>
        </div>
    )
}


export default OtherUser;