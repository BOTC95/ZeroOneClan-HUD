export const panelDefinition = [
  {
    "label": "Display settings",
    "name": "display_settings",
    "inputs": [
      {
        "type": "select",
        "name": "scoreboard_match_format",
        "label": "Scoreboard – match format",
        "values": [
          {
            "name": "auto",
            "label": "Automatic (default BO1)"
          },
          {
            "name": "bo1",
            "label": "BO1"
          },
          {
            "name": "bo2",
            "label": "BO2"
          },
          {
            "name": "bo3",
            "label": "BO3"
          },
          {
            "name": "bo5",
            "label": "BO5"
          }
        ]
      },
      {
        "type": "text",
        "name": "scoreboard_event_text",
        "label": "Scoreboard – event text (freezetime)"
      },
      {
        "type": "select",
        "name": "replace_avatars",
        "label": "Players – portrait fallback",
        "values": [
          {
            "name": "if_missing",
            "label": "CS2 agents if player photo is missing (default)"
          },
          {
            "name": "team_logo_if_missing",
            "label": "Team logo if player photo is missing"
          },
          {
            "name": "always",
            "label": "Always use team logos"
          }
        ]
      },
      {
        "type": "select",
        "name": "player_health_style",
        "label": "Players – health display",
        "values": [
          {
            "name": "portrait",
            "label": "Vertical card fade (default)"
          },
          {
            "name": "classic",
            "label": "Classic HP line"
          }
        ]
      },
      {
        "type": "select",
        "name": "fire_effect_style",
        "label": "Hot streak – effect",
        "values": [
          {
            "name": "pixel",
            "label": "Pixel glow – smoke + pixels"
          },
          {
            "name": "off",
            "label": "Disabled"
          }
        ]
      },
      {
        "type": "select",
        "name": "fire_effect_test",
        "label": "Hot streak – preview mode (use Live for broadcast)",
        "values": [
          {
            "name": "live",
            "label": "Live match (default)"
          },
          {
            "name": "preview",
            "label": "Preview – first left player and left team"
          }
        ]
      },
      {
        "type": "action",
        "name": "boxesState",
        "values": [
          {
            "name": "show",
            "label": "Show freezetime graphics"
          },
          {
            "name": "hide",
            "label": "Hide freezetime graphics"
          }
        ],
        "label": "Freezetime graphics"
      },
      {
        "type": "text",
        "name": "radar_veto_text",
        "label": "Radar – rotating veto text (10 seconds)"
      },
      {
        "type": "image",
        "name": "radar_banner_image",
        "label": "Radar – banner logo"
      },
      {
        "type": "text",
        "name": "radar_banner_logo_url",
        "label": "Radar – logo URL (optional)"
      },
      {
        "type": "select",
        "name": "radar_banner_visibility",
        "label": "Radar – logo visibility",
        "values": [
          {
            "name": "always",
            "label": "Always"
          },
          {
            "name": "freezetime",
            "label": "Freezetime & timeouts"
          },
          {
            "name": "disabled",
            "label": "Disabled"
          }
        ]
      },
      {
        "type": "action",
        "name": "toggleRadarView",
        "values": [
          {
            "name": "toggler",
            "label": "Toggle radar view"
          }
        ]
      },
      {
        "type": "select",
        "name": "sponsor_rotation",
        "label": "Sponsors – rotation interval",
        "values": [
          {
            "name": "5",
            "label": "5 seconds"
          },
          {
            "name": "8",
            "label": "8 seconds"
          },
          {
            "name": "10",
            "label": "10 seconds"
          },
          {
            "name": "15",
            "label": "15 seconds"
          },
          {
            "name": "20",
            "label": "20 seconds"
          }
        ]
      },
      {
        "type": "image",
        "name": "sponsor_1",
        "label": "Sponsor 1 – upload logo"
      },
      {
        "type": "text",
        "name": "sponsor_1_url",
        "label": "Sponsor 1 – image URL (alternative)"
      },
      {
        "type": "image",
        "name": "sponsor_2",
        "label": "Sponsor 2 – upload logo"
      },
      {
        "type": "text",
        "name": "sponsor_2_url",
        "label": "Sponsor 2 – image URL (alternative)"
      },
      {
        "type": "image",
        "name": "sponsor_3",
        "label": "Sponsor 3 – upload logo"
      },
      {
        "type": "text",
        "name": "sponsor_3_url",
        "label": "Sponsor 3 – image URL (alternative)"
      },
      {
        "type": "image",
        "name": "sponsor_4",
        "label": "Sponsor 4 – upload logo"
      },
      {
        "type": "text",
        "name": "sponsor_4_url",
        "label": "Sponsor 4 – image URL (alternative)"
      },
      {
        "type": "image",
        "name": "sponsor_5",
        "label": "Sponsor 5 – upload logo"
      },
      {
        "type": "text",
        "name": "sponsor_5_url",
        "label": "Sponsor 5 – image URL (alternative)"
      },
      {
        "type": "image",
        "name": "sponsor_6",
        "label": "Sponsor 6 – upload logo"
      },
      {
        "type": "text",
        "name": "sponsor_6_url",
        "label": "Sponsor 6 – image URL (alternative)"
      }
    ]
  },
  {
    "label": "Player & Match overview",
    "name": "preview_settings",
    "inputs": [
      {
        "type": "player",
        "name": "player_preview",
        "label": "Pick a player to preview"
      },
      {
        "type": "checkbox",
        "name": "player_preview_toggle",
        "label": "Show player preview"
      },
      {
        "type": "match",
        "name": "match_preview",
        "label": "Pick an upcoming match"
      },
      {
        "type": "checkbox",
        "name": "match_preview_toggle",
        "label": "Show upcoming match"
      }
    ]
  }
] as const;