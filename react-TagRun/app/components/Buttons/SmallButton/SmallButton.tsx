import "./SmallButton.css";

const SmallButton = ({ Text }: { Text: string;  }) => {
    return (
        <button className="small-button-container">
            <h6 className="small-button-text">{Text}</h6>
        </button>
    );
}

export default SmallButton;