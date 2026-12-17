import { IconButton, Tooltip, Typography } from "@material-ui/core";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";

// ? control — explanation on hover (Rails helpTooltip behavior).
// Pass `text` for plain copy, or `content` for structured help (e.g. dial totals).
export default function WidgetHelp({ text, content, label }) {
  return (
    <Tooltip
      arrow
      interactive
      placement="bottom-start"
      enterDelay={200}
      leaveDelay={200}
      title={
        content || (
          <Typography
            variant="body2"
            style={{ maxWidth: 360, lineHeight: 1.45, padding: 4 }}
          >
            {text}
          </Typography>
        )
      }
    >
      <IconButton
        size="small"
        aria-label={label || "Help"}
        onMouseDown={(e) => {
          // Keep grid drag from starting when interacting with help.
          e.stopPropagation();
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        style={{ color: "#c45a0f", padding: 4 }}
      >
        <HelpOutlineIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
