// The message under a field the form refused, linked to it by its id (the field's aria-describedby), so that a screen
// reader reads it with the field. Nothing when there is no message
const FieldError = ({ id, message }: { id: string; message: string | null }) => {
    if (!message) return;

    return (
        <p id={id} className="mt-1 text-xs text-red-600">
            {message}
        </p>
    );
};

export default FieldError;
