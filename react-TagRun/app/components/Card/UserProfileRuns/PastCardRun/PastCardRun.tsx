import "./PastCardRun.css";


const PastRunCard = ({Datum}:{Datum:String;}) => {
    return (
        <div className="past-run-card-container">
            <div className="card-header">
                <h5>{Datum}</h5>
                
            </div>
            
        </div>
    );
}   

export default PastRunCard;