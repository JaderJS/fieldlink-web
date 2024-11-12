const SIMULATION = {
    POINT_TO_POINT_01: {
        NODES: [
            {
                "id": "0",
                "type": "portable",
                "data": {
                    "label": "default",
                    "rx": 100,
                    "tx": 100,
                    "status": "idle",
                    "type": {
                        "sql": "CSQ"
                    }
                },
                "position": {
                    "x": 258.33333333333337,
                    "y": 7.291666666666686
                },
                "style": {
                    "rotate": "90",
                    "borderRadius": "100%",
                    "backgroundColor": "#fff",
                    "width": 50,
                    "height": 50,
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center"
                },
                "measured": {
                    "width": 50,
                    "height": 50
                },
                "selected": true,
                "dragging": false
            },
            {
                "id": "1",
                "type": "portable",
                "data": {
                    "label": "default",
                    "rx": 100,
                    "tx": 100,
                    "status": "idle",
                    "type": {
                        "sql": "CSQ"
                    }
                },
                "position": {
                    "x": 38.541666666666686,
                    "y": 209.11458333333337
                },
                "style": {
                    "rotate": "90",
                    "borderRadius": "100%",
                    "backgroundColor": "#fff",
                    "width": 50,
                    "height": 50,
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center"
                },
                "measured": {
                    "width": 50,
                    "height": 50
                },
                "selected": false,
                "dragging": false
            },
            {
                "id": "2",
                "type": "portable",
                "data": {
                    "label": "default",
                    "rx": 100,
                    "tx": 100,
                    "status": "idle",
                    "type": {
                        "sql": "CSQ"
                    }
                },
                "position": {
                    "x": -219.79166666666669,
                    "y": 27.083333333333314
                },
                "style": {
                    "rotate": "90",
                    "borderRadius": "100%",
                    "backgroundColor": "#fff",
                    "width": 50,
                    "height": 50,
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center"
                },
                "measured": {
                    "width": 50,
                    "height": 50
                },
                "selected": false,
                "dragging": false
            },
            {
                "id": "3",
                "type": "portable",
                "data": {
                    "label": "default",
                    "rx": 100,
                    "tx": 100,
                    "status": "idle",
                    "type": {
                        "sql": "CSQ"
                    }
                },
                "position": {
                    "x": -35.41666666666663,
                    "y": -171.22395833333334
                },
                "style": {
                    "rotate": "90",
                    "borderRadius": "100%",
                    "backgroundColor": "#fff",
                    "width": 50,
                    "height": 50,
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center"
                },
                "measured": {
                    "width": 50,
                    "height": 50
                },
                "selected": false,
                "dragging": false
            }
        ],
        EDGES: [
            {
                "id": "2-0",
                "source": "0",
                "target": "2",
                "className": "temp",
                "type": "animatedSVG",
                "data": {
                    "isSend": false
                }
            },
            {
                "id": "2-1",
                "source": "2",
                "target": "1",
                "className": "temp",
                "type": "animatedSVG",
                "data": {
                    "isSend": false
                }
            },
            {
                "id": "2-3",
                "source": "2",
                "target": "3",
                "className": "temp",
                "type": "animatedSVG",
                "data": {
                    "isSend": false
                }
            },
            {
                "id": "3-0",
                "source": "0",
                "target": "3",
                "className": "temp",
                "type": "animatedSVG",
                "data": {
                    "isSend": false
                }
            },
            {
                "id": "3-1",
                "source": "3",
                "target": "1",
                "className": "temp",
                "type": "animatedSVG",
                "data": {
                    "isSend": false
                }
            },
            {
                "id": "1-0",
                "source": "0",
                "target": "1",
                "className": "temp",
                "type": "animatedSVG",
                "data": {
                    "isSend": false
                }
            }
        ]
    }
}

export { SIMULATION }