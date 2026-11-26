
export const toMs = (time:number , unit:string)=>{
    switch (unit){
        case 'seconds':
            return time * 1000;
        case 'minutes':
            return time * 60 * 1000;
        case 'hours':
            return time * 60 * 60* 1000;
        default:
            return time;
    }
};


export const toSeconds = (time:number , unit:string)=>{
    switch (unit){
        case 'milliseconds':
            return time / 1000;
        case 'minutes':
            return time * 60;
        case 'hours':
            return time * 60 * 60;
        default:
            return time;
    }
};