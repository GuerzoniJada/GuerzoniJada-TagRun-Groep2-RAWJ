import "./BasicButton.css";

interface BasicButtonProps {
  Text: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const BasicButton = ({Text, onClick, disabled, className}: BasicButtonProps) => {
    const classes = `basic-button ${className ? className : ''}`.trim();
    return (
      <div className="basic-button-container">
        <button type="button" className={classes} onClick={onClick} disabled={disabled}>
          <h4>{Text}</h4>
        </button>
      </div>
    );
}
export default BasicButton;
