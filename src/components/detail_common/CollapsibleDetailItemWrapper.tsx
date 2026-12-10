import React, { useState } from "react";
import {
  Box,
  Collapse,
  Container,
  IconButton,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import theme from "../../app/theme";

interface CollapsibleDetailItemWrapperProps {
  title: string;
  defaultExpanded?: boolean;
  contentPl?: number;
}

const CollapsibleDetailItemWrapper: React.FC<
  CollapsibleDetailItemWrapperProps
> = ({ title, defaultExpanded = true, contentPl = 4, children }) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const toggle = () => setExpanded((prev) => !prev);

  return (
    <Container>
      <Box py={2} mb={2} px={2} mt={4}>
        <Box borderLeft={4} pr={6} borderColor="primary.main">
          <Box
            pl={4}
            display="flex"
            alignItems="center"
            onClick={toggle}
            sx={{ color: theme.palette.common.black, cursor: "pointer" }}
          >
            <Typography variant="h5">{title}</Typography>
            <IconButton
              aria-label={expanded ? "Sbalit" : "Rozbalit"}
              aria-expanded={expanded}
              size="small"
              sx={{
                ml: 1,
                color: theme.palette.common.black,
                transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                transition: theme.transitions.create("transform", {
                  duration: theme.transitions.duration.shortest,
                }),
              }}
              onClick={(event) => {
                event.stopPropagation();
                toggle();
              }}
            >
              <ExpandMoreIcon />
            </IconButton>
          </Box>
          <Collapse in={expanded} timeout="auto">
            <Box pl={contentPl} mt={1}>
              {children}
            </Box>
          </Collapse>
        </Box>
      </Box>
    </Container>
  );
};

export default CollapsibleDetailItemWrapper;
