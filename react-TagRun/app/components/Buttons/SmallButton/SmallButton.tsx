import "./SmallButton.css";

type Props = {
    Text: string;
    onClick?: () => void;
    disabled?: boolean;
};

const SmallButton = ({ Text, onClick, disabled }: Props) => {
    return (
        <button className="small-button-container" onClick={onClick} disabled={disabled}>
            <h6 className="small-button-text">{Text}</h6>
        </button>
    );
};

export default SmallButton;