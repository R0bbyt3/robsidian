export const tests = {
  "read": [
    {
      "variables": [
        "head"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nb = Node(20)\na = Node(10)\na.next = b\nhead = a\nresult = ",
          "\nassert result == 20"
        ],
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nb = Node(73)\na = Node(10)\na.next = b\nhead = a\nresult = ",
          "\nassert result == 73"
        ]
      ],
      "kind": "value",
      "before": "b = Node(20)\na = Node(10)\na.next = b\nhead = a\nresult = ",
      "end": ""
    },
    {
      "variables": [
        "head"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node b = {20, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    int result = ",
          ";\n    return (result == 20) ? 0 : 1;\n}"
        ],
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node b = {73, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    int result = ",
          ";\n    return (result == 73) ? 0 : 1;\n}"
        ]
      ],
      "kind": "value",
      "before": "    Node b = {20, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    int result = ",
      "end": ";"
    }
  ],
  "advance": [
    {
      "variables": [
        "head",
        "current"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nb = Node(20)\na = Node(10)\na.next = b\nhead = a\ncurrent = head\n",
          "\nassert current == b and head == a"
        ]
      ],
      "kind": "assign",
      "before": "b = Node(20)\na = Node(10)\na.next = b\nhead = a\ncurrent = head\n",
      "end": ""
    },
    {
      "variables": [
        "head",
        "current"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node b = {20, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    Node *current = head;\n    ",
          "\n    return (current == &b && head == &a) ? 0 : 1;\n}"
        ]
      ],
      "kind": "assign",
      "before": "    Node b = {20, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    Node *current = head;\n    ",
      "end": ""
    }
  ],
  "first": [
    {
      "variables": [
        "head",
        "new"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nc = Node(20)\nb = Node(10)\nb.next = c\na = Node(5)\na.next = b\nhead = b\nnew = a\n",
          "\nassert head == a and head.next == b"
        ]
      ],
      "kind": "assign",
      "before": "c = Node(20)\nb = Node(10)\nb.next = c\na = Node(5)\na.next = b\nhead = b\nnew = a\n",
      "end": ""
    },
    {
      "variables": [
        "head",
        "new"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node c = {20, NULL};\n    Node b = {10, &c};\n    Node a = {5, &b};\n    Node *head = &b;\n    Node *new = &a;\n    ",
          "\n    return (head == &a && head->next == &b) ? 0 : 1;\n}"
        ]
      ],
      "kind": "assign",
      "before": "    Node c = {20, NULL};\n    Node b = {10, &c};\n    Node a = {5, &b};\n    Node *head = &b;\n    Node *new = &a;\n    ",
      "end": ""
    }
  ],
  "last": [
    {
      "variables": [
        "head",
        "last",
        "new"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nc = Node(30)\nb = Node(20)\na = Node(10)\na.next = b\nhead = a\nlast = b\nnew = c\n",
          "\nassert last == b and last.next == c"
        ]
      ],
      "kind": "assign",
      "before": "c = Node(30)\nb = Node(20)\na = Node(10)\na.next = b\nhead = a\nlast = b\nnew = c\n",
      "end": ""
    },
    {
      "variables": [
        "head",
        "last",
        "new"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node c = {30, NULL};\n    Node b = {20, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    Node *last = &b;\n    Node *new = &c;\n    ",
          "\n    return (last == &b && last->next == &c) ? 0 : 1;\n}"
        ]
      ],
      "kind": "assign",
      "before": "    Node c = {30, NULL};\n    Node b = {20, NULL};\n    Node a = {10, &b};\n    Node *head = &a;\n    Node *last = &b;\n    Node *new = &c;\n    ",
      "end": ""
    }
  ],
  "middle": [
    {
      "variables": [
        "prev",
        "new"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nc = Node(25)\nb = Node(30)\na = Node(20)\na.next = b\nprev = a\nnew = c\n",
          "\nassert prev.next == b and new.next == b"
        ]
      ],
      "kind": "assign",
      "before": "c = Node(25)\nb = Node(30)\na = Node(20)\na.next = b\nprev = a\nnew = c\n",
      "end": ""
    },
    {
      "variables": [
        "prev",
        "new"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node c = {25, NULL};\n    Node b = {30, NULL};\n    Node a = {20, &b};\n    Node *prev = &a;\n    Node *new = &c;\n    ",
          "\n    return (prev->next == &b && new->next == &b) ? 0 : 1;\n}"
        ]
      ],
      "kind": "assign",
      "before": "    Node c = {25, NULL};\n    Node b = {30, NULL};\n    Node a = {20, &b};\n    Node *prev = &a;\n    Node *new = &c;\n    ",
      "end": ""
    }
  ],
  "remove": [
    {
      "variables": [
        "prev",
        "removed"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nc = Node(30)\nb = Node(20)\nb.next = c\na = Node(10)\na.next = b\nprev = a\nremoved = prev.next\n",
          "\nassert prev.next == c and removed == b"
        ]
      ],
      "kind": "assign",
      "before": "c = Node(30)\nb = Node(20)\nb.next = c\na = Node(10)\na.next = b\nprev = a\nremoved = prev.next\n",
      "end": ""
    },
    {
      "variables": [
        "prev",
        "removed"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node c = {30, NULL};\n    Node b = {20, &c};\n    Node a = {10, &b};\n    Node *prev = &a;\n    Node *removed = prev->next;\n    ",
          "\n    return (prev->next == &c && removed == &b) ? 0 : 1;\n}"
        ]
      ],
      "kind": "assign",
      "before": "    Node c = {30, NULL};\n    Node b = {20, &c};\n    Node a = {10, &b};\n    Node *prev = &a;\n    Node *removed = prev->next;\n    ",
      "end": ""
    }
  ],
  "search": [
    {
      "variables": [
        "current"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\na = Node(30)\ncurrent = a\nresult = ",
          "\nassert result == 1"
        ],
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\na = Node(17)\ncurrent = a\nresult = ",
          "\nassert result == 0"
        ]
      ],
      "kind": "condition",
      "before": "a = Node(30)\ncurrent = a\nresult = ",
      "end": ""
    },
    {
      "variables": [
        "current"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node a = {30, NULL};\n    Node *current = &a;\n    int result = ",
          ";\n    return (result == 1) ? 0 : 1;\n}"
        ],
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node a = {17, NULL};\n    Node *current = &a;\n    int result = ",
          ";\n    return (result == 0) ? 0 : 1;\n}"
        ]
      ],
      "kind": "condition",
      "before": "    Node a = {30, NULL};\n    Node *current = &a;\n    int result = ",
      "end": ";"
    }
  ],
  "merge": [
    {
      "variables": [
        "tail",
        "node_a",
        "node_b"
      ],
      "cases": [
        [
          "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nc = Node(2)\nb = Node(4)\na = Node(1)\ntail = a\nnode_a = b\nnode_b = c\n",
          "\nassert tail.next == c and node_a == b"
        ]
      ],
      "kind": "assign",
      "before": "c = Node(2)\nb = Node(4)\na = Node(1)\ntail = a\nnode_a = b\nnode_b = c\n",
      "end": ""
    },
    {
      "variables": [
        "tail",
        "node_a",
        "node_b"
      ],
      "cases": [
        [
          "#include <stddef.h>\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\nint main(void) {\n    Node c = {2, NULL};\n    Node b = {4, NULL};\n    Node a = {1, NULL};\n    Node *tail = &a;\n    Node *node_a = &b;\n    Node *node_b = &c;\n    ",
          "\n    return (tail->next == &c && node_a == &b) ? 0 : 1;\n}"
        ]
      ],
      "kind": "assign",
      "before": "    Node c = {2, NULL};\n    Node b = {4, NULL};\n    Node a = {1, NULL};\n    Node *tail = &a;\n    Node *node_a = &b;\n    Node *node_b = &c;\n    ",
      "end": ""
    }
  ]
};
